# Rivet Paradox — Scope & Acceptance Baseline

## 8.1 — Scope & Acceptance Baseline

**Date:** 2026-12-07  
**Status:** planning baseline; no implementation or acceptance passed.  
**Pinned baseline:** djakuzi/build-and-break main 9493e5c0ea2c8aebd823c04b0473bd9ab42bee0c.  
**Plan:** [Roadmap plan](00-roadmap-plan.md).

## 1. Sources and evidence

Reopened [00-project-plan.md](../00-project-plan.md), [02-game-design/17-mvp.md](../02-game-design/17-mvp.md), [02-game-design/19-gdd-review.md](../02-game-design/19-gdd-review.md), [03-art-direction/16-art-direction-review.md](../03-art-direction/16-art-direction-review.md), [04-ui-ux/18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md), [05-tech-stack/22-tech-stack-review.md](../05-tech-stack/22-tech-stack-review.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [06-architecture/23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [07-networking/43-match-interruption-and-host-failure.md](../07-networking/43-match-interruption-and-host-failure.md), [07-networking/47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md), [08-roadmap/00-roadmap-plan.md](../08-roadmap/00-roadmap-plan.md). Original GDD §22 and §25 source order retained verbatim below; 6.42 supplies existing MVP-AC IDs. MVP-S/D/X IDs are new planning references only. Later explicit accepted refinements govern technical contracts, not product scope. Actual pinned tree:178 README/docs blobs, no application source. Stage7 1,604 projected paths are not implementation or required empty scaffolds. No practical or external verification.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| ROAD-SCP01 | Product baseline | Playable Engineering Sandbox |
| ROAD-SCP02 | Modes and loop | Three scenarios, shared semantic rules |
| ROAD-SCP03 | Feature register | Stable source order with planning IDs |
| ROAD-SCP04 | Acceptance register | Preserve MVP-AC01–14 |
| ROAD-SCP05 | Catalog and content | 24 candidate positions and RP-01 |
| ROAD-SCP06 | Exclusions | 15 deferred,5 excluded, desktop browser |
| ROAD-SCP07 | Architecture invariants | Source-neutral Game, independent Full/Limited |
| ROAD-SCP08 | Quality and delivery | Product DoD cumulative |
| ROAD-SCP09 | Gate and change control | Mandatory scope cannot silently shrink |
| ROAD-SCP10 | Planning handoff | WP-SCOPE-BASELINE output |

## 3. Decisions

### 8.1.1. Product baseline (ROAD-SCP01)

**Принято:** Keep 18 original GDD decisions,22 scope rows,14 acceptance criteria and24 candidate catalog positions. Reject physics-only, Solo-only or expanded full game as substitute for MVP. Intermediate thin slice may be smaller, explicitly not final MVP.

### 8.1.2. Modes and loop (ROAD-SCP02)

**Принято:** Singleplayer Sandbox, Multiplayer Sandbox and Arena1v1; Build–Test–Use–Break–Improve. Two physical computers required under supported conditions. Mode policy6.23, no duplicate simulation or network Game API. Exact durations/equipment/respawn/balance not finalized.

### 8.1.3. Feature register (ROAD-SCP03)

**Принято:** MVP-S01–22 refer to original GDD §22, no new scope. Trace owners, architecture, roadmap steps and feature oracle; actual proof for every row even without separate AC.

### 8.1.4. Acceptance register (ROAD-SCP04)

**Принято:** Original checklist and6.42 IDs retained. All mandatory, no fake pass; distinguish BLOCKED and NOT_RUN. Two browser contexts do not replace actual physical computers. Publish only after stage15 permission.

### 8.1.5. Catalog and content (ROAD-SCP05)

**Принято:** Seven original catalog groups retained. Links/cables may be relations; no requirement for24 distinct physical body types. One basic operator, stylized PBR, shared materials, one daylight preset; exact definitions/assets/balance still candidates.

### 8.1.6. Exclusions (ROAD-SCP06)

**Принято:** Deferred not promised; no dependency on them for mandatory scope. No mandatory account, own backend/server DB, mandatory paid infrastructure or grind. Mobile/native/Electron/Tauri/consoles excluded by project plan.

### 8.1.7. Architecture invariants (ROAD-SCP07)

**Принято:** Game knows semantic participants, not transport/UI/network roles. Game→Engine only; public command/step/read/apply/history/restore. Solo direct; shared one Full, two separate Limited, same encoded local/remote path. No migration, hidden safety tick, speculative canonical mutation or fabricated winner. Dependent protocol leaves default denied.

### 8.1.8. Quality and delivery (ROAD-SCP08)

**Принято:** Project plan ten criteria plus MVP-AC; actual build/test/CI, supported browsers, art/UI/audio/settings/accessibility, lifecycle and docs. W1/W2 candidate budgets, W3 stress not gameplay cap. No universal NAT or offline initial-load promise.

### 8.1.9. Gate and change control (ROAD-SCP09)

**Принято:** G1–G4/G9 blocked, remaining gates not run. Candidate details resolved within scope; material change requires explicit source/decision/alternative/evidence/impact review. No spending/deploy permission. Failed mandatory gate blocks affected release, not rebrand Solo as completed MVP.

### 8.1.10. Planning handoff (ROAD-SCP10)

**Принято:** Stage8 planning only. Work packages/dependencies refined8.2/24–29; stages9–16 retain approved roles. Actual repo178 README/docs blobs before this commit, no source. No tests or calendar estimates.

## 4. Product scenarios

| Scenario | Required experience | Exit evidence |
| --- | --- | --- |
| Singleplayer Sandbox | Build, test, use, break, improve, save/recreate Blueprint | Actual normal-user loop after assets available, no transport |
| Multiplayer Sandbox | Two players share RP-01 and build/control | Code/link join and actual legal effects from both players on distinct physical computers |
| Battle Arena 1v1 | Equal configured preparation budgets candidate, build/test then combat, character defeat objective candidate | Actual complete mode loop per finalized phase, permission and result rules |

Sandbox continuous without mandatory winner; unlimited construction acquisition under permitted policy, not infinite health/power or unlimited simulation. Arena candidate combat construction disabled, durations/equipment/respawn/draw parameters remain open under6.23. Shared interruption is not a Game mode transition. No new rule adopted. Prototype and early shared slice are interim milestones, not scope reduction.

## 5. Mandatory feature register

Original §22 entries verbatim. Owner and roadmap step indicate planned responsibility, not implementation authorization. AC suffix refers to MVP-AC; coverage not exclusive. All oracles planned, NOT_RUN or BLOCKED as applicable. Every feature must get evidence even without a dedicated AC (e.g. camera variants and local gravity).

| Scope ID | Source item | Architecture | Owner | Planning step | Feature oracle | AC suffix |
| --- | --- | --- | --- | --- | --- | --- |
| MVP-S01 | Персонаж и управление. | 6.15/29 | Game + Core Input / Match | 8.16/17 | Normal movement and interaction via public commands; no direct ECS mutation | 01/05/06/13 |
| MVP-S02 | Камера от первого и третьего лица. | 6.30 | Presentation / Core Input | 8.17 | Switch first/third person through normal UI; identical gameplay permissions | 01/06/13 |
| MVP-S03 | Свободная строительная камера. | 6.30/16 | Presentation / Match / Game | 8.17/18 | Free build camera selects valid semantic target; Game checks placement | 06/13 |
| MVP-S04 | Размещение и соединение компонентов. | 6.16/17 | Game Construction / Engine | 8.18 | Place and connect from empty assembly; invalid overlap rejected atomically | 05/06 |
| MVP-S05 | Редактирование конструкции. | 6.16/17 | Game Construction | 8.18 | Edit/remove authorized part or relation, coherent graph update | 05/06 |
| MVP-S06 | Жёсткие физические тела. | 6.8/10 | Engine / Game Physics | 8.11/16/18 | Real collision and fixed step; stable fixture with declared tolerances | 06/09 |
| MVP-S07 | Разрушаемые соединения. | 6.17/21 | Game Structure / Damage / Engine | 8.11/19 | Break eligible link; actual topology and physical split when disconnected | 08/09 |
| MVP-S08 | Индивидуальные повреждения. | 6.21 | Game Damage | 8.19 | Damage recorded per component, not universal machine HP | 08 |
| MVP-S09 | Наземный транспорт. | 6.18 | Game Machines / Engine | 8.18/19 | Build and drive ground machine with actual work and control | 06/07 |
| MVP-S10 | Электрическая энергия. | 6.19 | Game Energy | 8.19 | Actual bounded power grant/use; depleted case | 07 |
| MVP-S11 | Управляющие сигналы. | 6.20 | Game Control | 8.19 | Map signals to actual actuator response with causal permission checks | 07 |
| MVP-S12 | Базовые боевые действия. | 6.21 | Game Combat / Damage | 8.19/22 | Legal hit commits damage; prohibited action no effect | 08/12 |
| MVP-S13 | Локальное гравитационное поле. | 6.22 | Game Anomalies / Engine | 8.19/23 | One local gravity field affects eligible body under actual rules | 01/06 |
| MVP-S14 | Один испытательный полигон. | 6.23; ADD review | Game Environment / Presentation / Assets | 8.23 | One authored RP-01 usable in all modes; collision and spawn validity | 01/06/12 |
| MVP-S15 | Sandbox. | 6.23/33 | Game Modes / Match | 8.20/21/22 | Solo and shared Sandbox loop, no mandatory winner | 03/04/05/06 |
| MVP-S16 | Battle Arena. | 6.23/33 | Game Modes / Match | 8.22 | Two players prepare and combat; actual terminal precedence; interruption not result | 04/05/12 |
| MVP-S17 | Одиночная игра без сети. | 6.33/37;7.48 | Match / App | 8.16/21 | Transport factory throws if called; actual Solo succeeds after assets available | 03/13 |
| MVP-S18 | P2P-игра двух игроков. | 7.3/18/48 | Core Transport / Match | 8.14/20/22 | Two physical computers, approved route, real shared action and scoped outcome | 04/05/14 |
| MVP-S19 | Подключение по коду или ссылке. | 7.14–18 | Match Session / App | 8.20/22 | Explicit create/join by code or link, admit one guest, no registration or router secret | 04/14 |
| MVP-S20 | Строительный бюджет. | 6.23 | Game Modes / Resources | 8.19/22 | Actual permitted cost debited once; insufficient budget denied | 06/12 |
| MVP-S21 | Сохранение и импорт Blueprint. | 6.24/32 | Game Blueprint / Core Storage / Match | 8.21 | Save/import/recreate with fresh IDs/current cost; invalid input rejected | 10 |
| MVP-S22 | Контролируемое получение и восстановление состояния. | 6.25–27 | Game State/History / Match | 8.16/21 | Trusted checkpoint continuation, scoped apply separately, failed candidate unchanged | 11/13 |

## 6. Acceptance register

Source wording verbatim, original checklist order and6.42 IDs. BLOCKED indicates known missing prerequisite, NOT_RUN indicates no practical evidence; both non-passing. All14 mandatory.

| ID | Original criterion | Owner | Actual evidence stage | Planned oracle | Gate | Status |
| --- | --- | --- | --- | --- | --- | --- |
| MVP-AC01 | Игра запускается в desktop-браузере. | App / Foundation | 9/11/13 | Actual static dist, desktop keyboard/mouse play, supported browser/device recorded | G6 | NOT_RUN |
| MVP-AC02 | Игра опубликована на GitHub Pages. | Release / CI | 14/15 | Authorized HTTPS GitHub Pages publish of audited artifact; base path, assets and smoke evidence | G10 | NOT_RUN |
| MVP-AC03 | Одиночная игра работает без сетевой инициализации или подключения второго участника. Для проверки работы при полностью отключённом интернете необходимо сначала обеспечить доступность приложения и его необходимых ресурсов; механизм офлайн-загрузки не выбран. | Match / Core | 11/13 | Transport factory throwing on call; assets available; full Solo loop no network init | G6 | NOT_RUN |
| MVP-AC04 | Два игрока могут подключиться с разных компьютеров в поддерживаемых сетевых условиях. | Match Session / Core Transport | 11/13 | Two distinct physical computers on approved supported route; actual join/admission/start; failures and unknowns recorded | G1/G2/G7 | BLOCKED |
| MVP-AC05 | Оба игрока могут взаимодействовать с общим игровым миром. | Authority / Game / Player Match | 11/13 | Both users act, actual P11 effects once, authorized projections observed; no leak | G3/G7 | BLOCKED |
| MVP-AC06 | Игрок может построить управляемую машину с нуля. | Game Construction / Physics / Machines | 11/13 | Normal player builds chassis/drive/control/energy from scratch and drives, no prebuilt substitute | G3/G5 | NOT_RUN |
| MVP-AC07 | Машина использует энергию и управляющие сигналы. | Game Energy / Control / Machines | 11/13 | Actual power grant/use and signal causality; depleted and invalid cases | G3 | BLOCKED |
| MVP-AC08 | Компоненты и соединения могут получать повреждения. | Game Damage / Structure | 11/13 | Actual part/link damage with causal evidence; prohibited action no effect | G3 | NOT_RUN |
| MVP-AC09 | Конструкция может физически разделяться. | Game Structure / Engine | 11/13 | Disconnected graph becomes actual physical bodies, continuity within predeclared tolerance | G5 | NOT_RUN |
| MVP-AC10 | Blueprint сохраняется и повторно создаётся. | Game Blueprint / Core Storage / App | 11/13 | Actual IDB/file roundtrip as designed; recreate new IDs/current cost; invalid candidate unchanged | G3/G8 | BLOCKED |
| MVP-AC11 | Game позволяет контролируемо получать и восстанавливать состояние. | Game State/History / Match | 11/13 | Trusted exact-build checkpoint and continuation; separate scoped apply; invalid candidate unchanged; no untrusted native checkpoint | G3/G6 | NOT_RUN |
| MVP-AC12 | Battle Arena корректно определяет завершение матча. | Game Modes / Match | 11/13 | Actual Arena prepare/combat/defeat/draw/deadline per finalized rules; interruption never invents outcome | G3/G4/G7 | BLOCKED |
| MVP-AC13 | Game не зависит от сетевой реализации. | Engine / Game / Architecture audit | 9/11/12/13 | Actual AST/SFC/type/declaration/reexport/dynamic graph and headless runtime; forbidden edges absent | G6 | NOT_RUN |
| MVP-AC14 | Нет обязательной регистрации и платной инфраструктуры. | Foundation / Match / Release | 11/13/15 | Approved no-mandatory-cost profile, actual no-account join, terms/privacy/limits review and supported routes | G2/G10 | BLOCKED |

AC01 launch differs from AC02 release. Physical two-computer requirement supersedes earlier optional phrasing in project plan. Two independent contexts useful, not sufficient. AC03 gameplay after assets available; offline delivery mechanism separate unresolved issue. AC13 static plus declaration/runtime independence. Same audited artifact for release smoke. No universal P2P guarantee.

## 7. Candidate catalog

| Category | Count | Original positions |
| --- | ---: | --- |
| Structural | 5 | Блок, Балка, Панель, Клин, Платформа |
| Mechanical | 4 | Жёсткое соединение, Шарнир, Пружина, Подвижная направляющая |
| Mobility & Actuation | 4 | Колесо, Двигатель, Рулевой привод, Линейный привод |
| Energy | 3 | Аккумулятор, Источник питания, Энергетический кабель |
| Control & Logic | 4 | Контроллер, Переключатель, Сигнальный кабель, Датчик расстояния |
| Interaction & Combat | 3 | Управляющее сиденье, Игровое атакующее устройство, Защитная панель |
| Anomalous | 1 | Генератор гравитационного поля |
| Total | 24 | Functional candidates, not24 rigid bodies |

No silent removal. Exact item/relationship definitions, costs, geometry and balance closed later in8.13/18/19/23 and11. Minimal demonstration machine frame/wheels/motor/battery/controller/seat concept is not fixed blueprint. ADD: one operator model, RP-01 eight zones/nine environment archetypes candidate, stylized PBR, common materials, one daylight preset, actual damage/gravity feedback. UX: normal controls, contextual build, machine interaction, lobby, budget, Blueprint, settings, accessibility and safe feedback. No measured accessibility compliance or mandatory extended editor/debug tools.

## 8. Deferred and excluded

| Planning ID | Original deferred item |
| --- | --- |
| MVP-D01 | Летательные аппараты. |
| MVP-D02 | Водный транспорт. |
| MVP-D03 | Шагающие роботы. |
| MVP-D04 | Полноценная визуальная автоматизация. |
| MVP-D05 | Текстовое программирование устройств. |
| MVP-D06 | Промышленные производственные цепочки. |
| MVP-D07 | Процедурная фрагментация деталей. |
| MVP-D08 | Физическая деформация геометрии. |
| MVP-D09 | Порталы. |
| MVP-D10 | Временные аномалии. |
| MVP-D11 | Динамическая погода. |
| MVP-D12 | Редактор карт. |
| MVP-D13 | Расширенные инженерные испытания. |
| MVP-D14 | Боты. |
| MVP-D15 | Дерево технологий. |

Deferred not promised after MVP, no dependency for mandatory scope.

| Planning ID | Original excluded requirement |
| --- | --- |
| MVP-X01 | Обязательная регистрация. |
| MVP-X02 | Собственный backend. |
| MVP-X03 | Собственная серверная база данных. |
| MVP-X04 | Обязательная платная инфраструктура. |
| MVP-X05 | Обязательный гринд. |

Desktop browser keyboard/mouse and static GitHub Pages only. Mobile/Electron/Tauri/native/console excluded. Universal NAT traversal, trusted global ranking, paid TURN, migration/rollback, new modes not required. No automatic provider fallback or cost.

## 9. Cross-cutting product DoD

Project plan §8 ten criteria cumulative alongside scope/AC, not replaced.

| Area | Planned evidence |
| --- | --- |
| Core loop and both play styles | MVP-S01–22, AC03–12, three scenarios |
| Replayability, completion/restart | Actual mode result and explicit restart, no replay old shared run |
| Rooms, sync, delay and disconnect | AC04/05/14, G1–G4/G7/G8 |
| Independent contexts and physical computers | Controlled E2E plus actual remote route |
| Independence, typing, DAG and cleanup | AC13, actual AST/build/typecheck/headless, G6/G8 |
| Art/UI/audio/controls/graphics | ADD/UX, authored scenarios8.23/13 |
| Unit/integration/E2E and build | Actual evidence, no known unresolved critical defects, G9/G10 |
| Supported browsers and measured performance | W1/W2 qualification, W3 exploratory, G5 |
| Repo/CI/release/agent docs |9/10/14/15/16, AC02 |
| No mandatory infrastructure costs | AC14, G2/G10 |

W1 Low100 components/25 bodies/12 joints; W2 Target300/75/40 candidate required workloads; W3 stress600/150/80 not gameplay ceiling. 60Hz independent of presentation; W2 FPS>=58 and network CPU p95<=1.5ms/frame candidates; full envelopes7.47/51. No measured capability. Stack candidate versions pending actual stage9 resolution; provider/license gates open.

## 10. Gates and change control

| Gate | Status from7.52 | Planning step |
| --- | --- | --- |
| G1 actual transport | BLOCKED |8.14 |
| G2 infrastructure | BLOCKED |8.14 |
| G3 domain schemas | BLOCKED |8.13 |
| G4 safe recovery | BLOCKED |8.13 |
| G5 W2 feasibility | NOT_RUN |8.11/15 |
| G6 source independence | NOT_RUN |8.10/16/17 |
| G7 shared vertical slice | NOT_RUN |8.20/22 |
| G8 cleanup/security | NOT_RUN |8.14/27 |
| G9 risk evidence | BLOCKED |8.3–9/27 |
| G10 release | NOT_RUN |8.28 |

Retain7.52 canonical RSRC aliases and 603/604 active-only correction. No hidden release tick, FIFO cancellation or outcome inferred from silence. Failed gate does not permit deleting features or enabling unapproved services. Material change: source/decision, alternatives, evidence, scope/AC/gate/cost/security impact and explicit review; current scope stays until accepted. No spend or deployment authorization.

## 11. Planning work package

| Field | WP-SCOPE-BASELINE |
| --- | --- |
| Owner | Roadmap planning |
| Prerequisite | Stage7 review, GDD/ADD/UX/Tech/Architecture sources |
| Output | Source-linked22 features/14 AC/24 catalog/15 deferred/5 excluded |
| Entry | Pinned plan and sources available |
| Exit oracle | Counts/order/trace, saved file re-read and diff |
| Failure | Report precise gap, no invented scope |
| Downstream |8.2 milestone model,8.3 risk evidence,8.4–9 backlog,8.10–23 work planning,8.24–30 integration |
| Status | Planning only; no implementation/test/release |

Other work packages and final DAG assigned later; no duration estimate. Stage9 Foundation,10 Documentation & AI Agents,11 authorized Production,12 Code Quality Audit,13 Testing & Audit,14 CI/CD,15 Release after permission,16 Final Documentation.

## 12. Static verification

- source paths: PASS (planning data only)
- actual baseline: PASS (planning data only)
- 22 scope: PASS (planning data only)
- 14 acceptance: PASS (planning data only)
- 15 deferred: PASS (planning data only)
- 5 excluded: PASS (planning data only)
- 24 catalog: PASS (planning data only)
- scope AC references: PASS (planning data only)
- scope oracle: PASS (planning data only)
- unique IDs: PASS (planning data only)

No practical tests, build, dependency installation, source or provider activation.

## 13. Open risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-SCPR01 | Prototype counted as full MVP | Critical | All22 feature and14 AC evidence | 8.2/29/13/15 |
| ROAD-SCPR02 | Solo substituted for remote | Critical | Actual two-computer Sandbox/Arena | 8.20/22/13 |
| ROAD-SCPR03 | Game network dependency | Critical | Actual G6 AST/declaration/headless gate | 9/11/12/13 |
| ROAD-SCPR04 | Unsafe recovery claimed successful | Critical | Actual safety proof or terminate | 8.13/11/13 |
| ROAD-SCPR05 | Disconnect fabricates winner | Critical | Actual scoped committed result | 8.22/11/13 |
| ROAD-SCPR06 | Unclosed schema enabled | Critical | G3 concrete owner schema/predicate | 8.13/11 |
| ROAD-SCPR07 | Unapproved paid provider enabled | Critical | G2 approved profile and terms | 8.14/11/15 |
| ROAD-SCPR08 | Physics failure silently removes feature | Critical | Explicit model review and blocked criterion | 8.11/11/13 |
| ROAD-SCPR09 | Checkpoint confused with remote state | Critical | Separate controlled operations | 8.13/16/21/13 |
| ROAD-SCPR10 | Feature without dedicated AC omitted | Critical | MVP-S independent evidence | 8.25/27/13 |
| ROAD-SCPR11 | Catalog equated to exact body types | High | Preserve functional candidates | 8.23/11 |
| ROAD-SCPR12 | W3 treated as gameplay cap | High | Separate stress and scope | 8.15/13 |
| ROAD-SCPR13 | Solo implies offline first load | High | Separate delivery question | 8.21/13 |
| ROAD-SCPR14 | Arena settings presented as final | High | Owner rule closure | 8.22/11 |
| ROAD-SCPR15 | Deferred item becomes dependency | High | Scope and change review | 8.24/29 |
| ROAD-SCPR16 | Release documentation/artifact stale | High | Same artifact evidence and handoff | 14/15/16 |

All risks open. Next **8.2 — Delivery Strategy & Milestone Model**.
