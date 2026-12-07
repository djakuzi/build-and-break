# Rivet Paradox — MVP Content, UI, Audio & Polish

## 8.23 — MVP Content, UI, Audio & Polish

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 0d4fc3bb30c84c7a69ab43e4752142e4a09f8e08.  
**Status:** Production milestone planning only. Q18/M09/M10 NOT_RUN.  
**Sources:** [02-game-design/17-mvp.md](../02-game-design/17-mvp.md), [03-art-direction/03-color-palette.md](../03-art-direction/03-color-palette.md), [03-art-direction/06-component-design.md](../03-art-direction/06-component-design.md), [03-art-direction/08-environment-design.md](../03-art-direction/08-environment-design.md), [03-art-direction/16-art-direction-review.md](../03-art-direction/16-art-direction-review.md), [04-ui-ux/14-settings-and-pause.md](../04-ui-ux/14-settings-and-pause.md), [04-ui-ux/17-accessibility-and-localization.md](../04-ui-ux/17-accessibility-and-localization.md), [04-ui-ux/18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md), [05-tech-stack/18-localization-and-accessibility.md](../05-tech-stack/18-localization-and-accessibility.md), [05-tech-stack/21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md), [06-architecture/31-assets-resources-and-audio.md](../06-architecture/31-assets-resources-and-audio.md), [06-architecture/36-shared-ui-and-design-system.md](../06-architecture/36-shared-ui-and-design-system.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [02-delivery-strategy-and-milestone-model](02-delivery-strategy-and-milestone-model.md), [03-risk-prioritization-and-evidence-model](03-risk-prioritization-and-evidence-model.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [17-client-and-presentation-foundation](17-client-and-presentation-foundation.md), [19-energy-signals-combat-and-destruction](19-energy-signals-combat-and-destruction.md), [21-singleplayer-and-blueprint-completion](21-singleplayer-and-blueprint-completion.md), [22-multiplayer-and-arena-completion](22-multiplayer-and-arena-completion.md).

## 1. Scope and prerequisites

Q18 requires actual Q17, transitive Q15/Q16 and exact current evidence. M09 integrates all22 MVP features,14 acceptance criteria,24 functional catalog candidates, one RP-01 and three scenarios. M10 completes required art/UI/audio/settings/accessibility, optimization and regression after M09. No final release claim: AC02 actual GitHub Pages deployment Stage15, release qualification AC14/G10 later; actual no-account/approved profile evidence required earlier. Q19 audit after actual Q18. Preparatory asset/UX design can proceed independently, no circular requirement final art for early feasibility. Preserve15 deferred/5 excluded items, no unapproved new gameplay, ranked mode, bots, voice chat, world editor, paid service or mandatory music. No code, assets, installs, tests, provider or Blind changes in Stage8.

Alternatives: polished prototype replacing scope (reject); 24 bespoke bodies/unique material sets (reject); required functional assets plus shared authored families, all-mechanics integration then bounded presentation polish (accept). No fabricated resource inventory or final balance, performance results, legal clearance or user study.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-MPQ01 | M09 integration then M10 polish |
| ROAD-MPQ02 | One scope and candidate content register |
| ROAD-MPQ03 | 24 functional positions not body types |
| ROAD-MPQ04 | One RP-01 map for three modes |
| ROAD-MPQ05 | Authored zones and rule-owned access |
| ROAD-MPQ06 | Versioned semantic/visual asset separation |
| ROAD-MPQ07 | Minimal reusable resource families |
| ROAD-MPQ08 | Full ordinary feature integration |
| ROAD-MPQ09 | Required UI workflows before polish |
| ROAD-MPQ10 | Functional industrial palette and noncolor cues |
| ROAD-MPQ11 | Actual visual identity and scoped effects |
| ROAD-MPQ12 | Quality profiles independent of simulation |
| ROAD-MPQ13 | Bounded Web Audio and optional activation |
| ROAD-MPQ14 | Essential visual equivalents for sound |
| ROAD-MPQ15 | Native/Reka and contextual input |
| ROAD-MPQ16 | English baseline, Russian candidate second locale |
| ROAD-MPQ17 | Actual final-content performance and usability |
| ROAD-MPQ18 | Q18 dossier and audit handoff |

## 3. Work packages

MP01–MP12 local plan IDs, final WPs later8.24/25/29. 12 nodes, 17 hard internal edges, acyclic. M09 exit MP07, M10 exit MP12; MP08/09/10 can proceed independently after M09 integrated candidate, earlier nonblocking preparation permitted. Exact owner, allowed paths, evidence/prerequisites, source, fixture and independent oracle, output and failure disposition per final WP. No calendar/staffing estimates.

| ID | Hard internal predecessors | Milestone | Owner | Output / exit evidence |
| --- | --- | --- | --- | --- |
| MP01 | — | M09 | Architecture / all owners | Actual Q17 baseline, complete scope and content manifest |
| MP02 | MP01 | M09 | Game Definitions / Construction / Machines | 24 candidate positions mapped to qualified semantic definitions or relations |
| MP03 | MP01,MP02 | M09 | Environment / Modes / Physics | One RP-01 authored world, valid geometry/spawn/phase/field and balance fixtures |
| MP04 | MP02,MP03 | M09 | Assets / Art / Media | Reusable model/material/marking manifest and essential readable assets |
| MP05 | MP02,MP03 | M09 | Game / Match / Verification | Actual all22 integrated mechanics, three mode scenarios and complete contract evidence |
| MP06 | MP04,MP05 | M09 | App Features / Match / Presentation | All required UI workflows, correct pending/committed/unknown states and contextual input |
| MP07 | MP06 | M09 | Verification / Architecture | M09 integrated candidate and per-feature acceptance ledger |
| MP08 | MP07 | M10 | Art / Presentation / Renderer | Final required art, animation, VFX and quality profiles |
| MP09 | MP07 | M10 | Audio / Media / Presentation | Bounded required audio cues, activation, voice/lease lifecycle |
| MP10 | MP07 | M10 | App / Design System / Accessibility | Settings, localization, keyboard, contrast, comfort and readable diagnostics |
| MP11 | MP08,MP09,MP10 | M10 | Performance / all owners | Final-content W1/W2, delivery, usability and lifecycle requalification |
| MP12 | MP11 | M10 | Verification / Architecture | Q18 integrated artifact dossier and Q19 audit handoff |

## 4. Catalog and authored definitions

Preserve exact original seven groups,24 candidate functional positions (GD-MVP06,8.1), not24 independent body types or confirmed production definitions. Every row receives exact versioned Definition ID(s) or relation kind, current schema/owner capability, physical geometry/mass/COM/inertia/frames/limits, editable config/ports, condition and cost rules, allowed modes, asset/marker refs and positive/negative fixture. No substitute visual-only functionality. Earlier11 RP-P01 candidates reused only with current evidence. Unqualified springs/guide/actuators/source/sensor/protection/field etc must be addressed with actual owner evidence or explicitly hold dependent catalog acceptance. Equivalent consolidation of functional entries requires reviewed scope/compatibility mapping, not deletion or automatic new mechanics.

| Group | Candidate | Qualification target |
| --- | --- | --- |
| Structural | Block | Rigid part; standard place/connect/edit and per-part damage |
| Structural | Beam | Parametric supported geometry and load path; merge/split |
| Structural | Panel | Physical surface/collider, condition and material |
| Structural | Wedge | Non-axis-aligned shape and exact collider/orientation |
| Structural | Platform | Physical support and eligible attachment; character contact |
| Mechanical | Rigid connection | Semantic breakable edge, not mandatory separate body |
| Mechanical | Hinge | Actual revolute constraint; limits and remap |
| Mechanical | Spring | Qualified compliant constraint, no duplicate solver force |
| Mechanical | Movable guide | Qualified prismatic constraint and limits |
| Mobility & Actuation | Wheel | Actual contact, axle relation and passive motion |
| Mobility & Actuation | Motor | Bounded rotary work with actual grant/settlement |
| Mobility & Actuation | Steering actuator | Qualified angular effort/limits, actual control |
| Mobility & Actuation | Linear actuator | Qualified linear work/limits and grant |
| Energy | Battery | Bounded storage, ordinary charge/debit/loss |
| Energy | Power source | Explicit source policy and bounded generation; no implicit power |
| Energy | Energy cable | Typed directional functional relation, capacity and loss |
| Control & Logic | Controller | Typed registered mapping, power, next latch |
| Control & Logic | Switch | Approved typed state/trigger and eligible owner action |
| Control & Logic | Signal cable | Typed functional relation, no implicit rigid edge |
| Control & Logic | Distance sensor | Qualified permitted observation and unavailable state |
| Interaction & Combat | Control seat | Occupancy, clearance, mass once and binding |
| Interaction & Combat | Game attack device | Approved fictional capability and actual scoped effect |
| Interaction & Combat | Protective panel | Actual condition/protection policy; no visual-only armor |
| Anomalous | Gravity field generator | One qualified local field, explicit source/work and observable boundary |

Shared reusable primitive/model families for beam/block/panel/wedge/platform, housing and mechanical subassemblies, sockets/cables/marking; no claim exact mesh count. Definition version and asset revision independent. Physical shapes from Game/Engine definitions, not visual mesh or artist scaling. Offline export checks metre scale, RH/+Y-up convention, semantic forward and mount orientation including actual Three camera conversion, pivots vs COM, clips, materials, bounds and named approved visual attachment points. Independent actual fixture matches shape/mount and picking; visual preview advisory, no direct native or ECS setters. Finite cost/strength/drive/gain/battery/field values freeze after actual tests with versioned changes; no arbitrary final numerical values chosen.

## 5. RP-01 — Experimental Proving Ground

One compact authored world definition for Solo Sandbox, Multiplayer Sandbox and Battle Arena; exact semantic WorldDefinition ID/revision from Game, not UI label RP-01. Same physical geometry and compatible mode policy, not three separate maps. Eight candidate zones retained, layout and dimensions not approved final.

| Zone | Content and independent acceptance |
| --- | --- |
| Build Area A | Valid spawn/clearance and full assembly/test footprint; actual mode access |
| Build Area B | Equivalent candidate second area; no second participant required in Solo |
| Arena | Open experiment/combat area; actual movement and objective rules |
| Hangar | Readable technical landmark and qualified physical geometry |
| Ramps | Actual slope/contact and movement fixture |
| Obstacles | Actual clearance, maneuver and visibility fixture |
| Rough Terrain | Actual wheel/contact/stability and recoverability |
| Anomaly Test | Distinguish authored marking from actual active local gravity field |

Nine environment archetypes Floor, Wall, Ramp, Barrier, Support, Platform, Light Tower, Container, Sign. Static/dynamic/interactive/destructible/functional/decorative are explicit authorized classifications, not every prop interactive or destructible. Decorative art cannot be hidden collider or authority; required collision shapes verified with actual queries. Candidate layout uses open central Arena, two comparable build areas and peripheral test zones, Hangar landmark, no mandatory exact symmetry or final dimensions. Freeze geometry, finite simulation/build boundaries, spawn poses/clearance, actual routes and field locations prior to measurement. Arena roles swap and compare access, line of sight/travel, initial equipment and spawn; no cosmetic side advantage. Solo and shared Sandbox ordinary permitted recovery, Arena current mode phase/defeat/out-of-bounds only owner rules. Field source external/qualified powered policy and actual force/torque from8.19; violet zone marker not proof active. Use RP-01 as actual final-content benchmark, not RP-P01/ED/SV/MA thin fixture. One basic operator model, no full open world, extra map or weather system.

## 6. Asset and art production

Carry Stylized Industrial Sci-Fi, Experimental Engineering identity, Modular Hard Surface, Experimental Operator (compact closed helmet), modular industrial machines, Stylized PBR, one main daylight preset and Mechanical Paradox identity. Prioritize readable connections, operator silhouettes, geometry, critical state feedback. One operator base with redundant side identifier, no different stats/skeleton required. Shared visual families, reusable atlas/material templates where actually compatible; no per-instance texture/material clones unless needed. Basic locomotion/idle/interaction/seat animation, actual driven wheel/joint motion from authorized committed state, no animation callback authoritative gameplay. Break VFX/cracks/sparks and field visualization from actual scoped condition/events; missing state is not destruction. No procedural fragmentation, cinematic sequence or elaborate interiors required.

Immutable authored asset manifest stable asset key/kind/revision/hash/URL/dependencies/criticality, exact definition→asset binding and compatible build, dependency DAG and local approved paths. Authoring master separate from deployable runtime. GLB self-contained baseline, shared PNG/JPEG, approved glTF validation, WAV masters and qualified browser audio formats, WOFF2 fonts; Blender candidate from5.22/6.31. Optional KTX2/Meshopt only after actual quality/decode/total-size evidence and review, no new mandatory CDN or loader. Offline check external URI/extensions, exact asset hashes, axis/pivot/scale/material slots/clips; actual renderer/load tests. Provenance/license inventory per asset/derivative/font, author/source/license/attribution/redistribution and review status, no unlicensed asset in release. Rivet Paradox name/emblem uniqueness not cleared, legal/name/license gate Stage11/15; no claims about trademark availability. No actual design/logo generation in planning.

Required groups: boot UI/font/icons; playable operator and catalog shapes/markers; RP-01 static geometry and environment; essential state cues and UI; optional decorative VFX/preview/ambient. Explicit known readiness per group, no fake percentage or GPU warmup from decode. Required readable minimum missing blocks relevant client readiness (Game independent); optional asset may degrade to approved readable placeholder. Audio blocked/unavailable nonfatal. Core Media supplied registry/loader, one compatible cache owner per representation; owned independent leases, one in-flight task, cancel waiter only, late generation check, actual release/idle eviction, no active lease eviction or shared texture double-dispose. Graphics/audio context-specific representation and actual cleanup. Exact master location and owner paths verify6.41/production, no new scaffolds.

## 7. Required UI/UX integration

Use approved App/Match/Presentation boundary, Native HTML for simple controls, justified Reka complex primitives, actual pinned libraries5.22. Shared component props finite typed semantic tokens, CSS primitive→semantic→component, scope-aware portal/root, no arbitrary CSS/HTML from user strings, no shared layer Game/SDK refs. No UI store as canonical simulation or network state. Required workflows from4.1–17; optional tools only if actual scoped capability.

| Surface | Required minimum and oracle |
| --- | --- |
| Main menu / shell | Explicit Solo/Create/Join, library/settings without Game, actual loading/error/exit; no network/audio import effects |
| Session / Lobby | Code/link, approval, current consent/Ready, start/cancel; no secret in UI state outside intentional share surface |
| HUD / interaction | Actual actor/context/condition/energy/crosshair/available action, text+icon, unknown not zero, current bindings |
| Build workspace | Catalog, preview, free/grid/socket placement, rotate/connect/edit/remove and current cost, actual P11 outcome; no live undo |
| Inventory/equipment | Only supported items/custody and slots/actions, no expanded inventory system or fake ownership |
| Configuration / diagnostics | Actual allowed port/config values/units, selected relevant facts, invalid/unavailable reasons, bounded inspector |
| Blueprint | Independent capture/draft/import/export/library/actual tx.done and current ordinary placement, no automatic spawn |
| Modes / results | Solo/local pause; shared status and no global menu pause; Arena phase/ready/budget/actual result or unknown |
| Settings / feedback | Contextual bindings/camera/quality/sound/UI scale/language/comfort, pending/committed/denied/unknown/retry/leave distinctions |

No mandatory advanced docking, unrestricted diagnostics, general scripting or full translation of unsupported future screens. Actual user flow from empty world to build/test/use/break/improve and recreate. Preserve same ordinary Match intents as earlier slices; errors typed and localized, no hidden existence leaks, no fake successful result from transport or animation. Essential controls reachable by keyboard, standard focus and Escape hierarchy, IME/text entry and system shortcut compatibility, pointer-lock actual event, no gesture simultaneously clicks UI and applies gameplay. Context/menu/focus/visibility/seat revoke uses actual Q06 proof or safe nonadvancing stop, fresh press only. Do not equate UX polish with new controls that bypass owner validation.

## 8. Visual identity, feedback and quality

Experimental Industrial palette exact Graphite #20262E, Gunmetal #414C58, Steel #84919E, Light Alloy #DCE2E7, Industrial White #F0F2F4, Rubber Black #171B20, Industrial Amber #E5AD57, Anomaly Violet #A78BFA. Functional category cues structural #84919E, mechanical #B99A63, energy #E5AD57, logic #60A5DA, protection #63B49B, combat #D77958, anomalous #A78BFA. Category distinct from state/selection/focus/side, use label/icon/pattern/shape, protected markings and actual contrast. No palette pair pre-certified. UI dark baseline, no mandatory light theme. Inter4.1 variable WOFF2 candidate Latin/Cyrillic and system fallback with license/glyph check, tabular numbers as needed. Candidate display28–32, section18–24, body14–16, supporting12–14 CSS px at nominal scale, not accessibility minimum; shared spacing/radius6.36.

Renderer maps current authorized semantic IDs/generation to independent visual representation; no mesh-slot identity reused for selection, picking advisory. Snap/cut interpolation on split/teleport/restore/scope change, clear stale transient effects, actual scoped events dedup by approved identity; no visual-only hit or collision. Mechanical animations actual committed relative transforms; pending ghost visually distinct. Ambient and damage VFX bounded pools, no flash/shake dependency for essential cue. Use shared geometry/material instancing where actual per-instance state and picking/LOD bounds valid; profile before optimize. No shader/mesh feature chosen by untested assumption.

| Quality candidate | Render buffer policy | Shadow policy |
| --- | --- | --- |
| Low | ratio .75, pixel cap1280x720 | off or one512 |
| Medium | ratio1.0, cap1920x1080 | one1024 |
| High | min(DPR,1.5), cap2560x1440 | up to2048 if qualified |

Aspect preserved; CSS UI scale independent. Quality controls shadow/reflection/LOD/particles and optional lighting; actual cue equivalence across profiles, no tick/substep/collision/visibility authority or network scope change. Reduced motion/flash overrides cosmetics. Context loss stops affected technical representation; actual lifecycle per owner, no Game corruption or old resource use. Essential signal readability test dense actual W2 on Low/Medium/High as applicable and actual lighting backgrounds, not just swatches.

## 9. Audio

Web Audio API baseline single app AudioContext, explicit user gesture create/resume promptly, actual state and readiness; running not proof audible hardware, blocked/suspended/unavailable explicit, no Game stop from audio failure. Core Audio Tool owns technical listener/voice/bus graph, Media shared decoded leases, Presentation maps actual permitted facts; no Game audio IDs, browser clocks or assets. UI click separate local cue from actual P11 placement/rejection. Minimum sound roles candidate: UI action/error, placement/connect, actual motor/rolling state, impact/damage/break, authorized field/ambient where appropriate; no mandatory soundtrack/voice chat or one file per catalog position. Final samples/mix/attenuation/loop tuning measured, licensed assets only. Every essential audio cue duplicated visually/textually within same scope, mute or denied audio still playable.

Master, World/SFX, UI and Ambient if used; no mandatory Music bus. Finite normalized gain[0,1], bounded per-voice level and smooth ramps, no double connection. Source→gain/panner as applicable→bus→master→destination. One listener anchored to authorized actor/seat, actual camera orientation conversion, free build camera not unrestricted listening position; no hidden source disclosure. Actual current state loops only; unavailable not stopped/operating assumption, stale transient dropped on resume/mute/restore. New source per voice, independent voice IDs, stop exact owner/voice not asset key, shared buffer leases, ended/stop race once, pending/fading voices count against cap.

Candidate32 spatial+8 nonspatial voices, compare16/32/64 spatial, decoded AudioBuffer24MiB Low/48MiB Target within total CPU estimate. PCM analytical example stereo48kHz Float32 10s =3,840,000B (~3.66MiB) excluding overhead; encoded transfer distinct. One shared buffer not per-source duplicate. Stable priority/hysteresis, bounded repeated contact cues, essential information retained visually even if voice dropped. Session end/restore stops scoped voices and pending starts, releases leases; shared idle buffers and app UI context survive within budget, app shutdown actual close once. OfflineAudioContext graph test not actual activation/hardware proof. Actual browser/user gesture, denied playback, independent simultaneous loops, mute/unmute, late resume/disposal and memory/glitch measurements.

## 10. Accessibility, localization and settings

Plan English complete base/fallback as proposed5.18, Russian second locale candidate for first version. Require all mandatory English labels/reasons/actions/help/settings and supported terms; Russian enabled as supported only after equivalent mandatory-surface coverage, glossary and human review. No commitment both complete or other languages/RTL. Explicit local allowlisted language preference, no account, switch after actual catalog readiness, fallback available in bootstrap, preserve current Game/Match/IDs/lease; no untrusted translation templates, no remote translation fetch or v-html. vue-i18n11.4.25 pinned candidate per5.22, use approved composition APIs; trusted static catalogs; check keys/placeholder sets/plural forms/duplicates/glyph coverage. Candidate Russian 0/1/2/5/11/21/22/25/fraction tests and pseudolocale expansion candidate +30%/+50%, no assumption default pluralization correct. Names, invitation, IDs/serialization unchanged. Canonical SI numerical values separate from display. Strict locale decimal parser preserves draft/IME, grouping rules and ambiguous mixed separator reject; no Intl formatting as parser, actual en 1,500.5 and ru 1 500,5 equivalent canonical1500.5 only under approved grouping policy. Use logical ticks for duration, explicit units and unknown distinct. Local preference storage bounded/versioned; failure nonfatal and reported.

Integrated accessibility not blanket certification: native semantic roles/labels, keyboard ordinary controls, visible focus, predictable modal/portal Escape, no color-only critical cue, inspect actual contrast. Candidate WCAG-inspired internal contrast targets4.5:1 normal text,3:1 large text/essential UI graphical boundary where applicable, actual composited backgrounds; not a compliance claim. UI scale100/125/150% candidate, browser200% zoom and narrow desktop reflow, no mandatory mobile or gamepad or full keyboard-only spatial control. Reduced nonessential camera shake/motion/flashes, stable reticle/essential field/damage cue; no mandatory audio. Configurable bindings, conflicts and reset, locale-aware labels, no stale held input after rebinding. Meaningful reasons and next available action, do not guess unknown. Test ordinary screen keyboard path, focus/IME/capture, contrast and dense scene, scale/reflow, both candidate locales/fallback failure and accessibility overrides with actual user observation. Settings cannot mutate simulation, authority, scope or opponent language. User study participants per8.12 candidate at least two independent first-time testers and additional targeted users if available; missing participants/hardware explicit BLOCKED, no universal usability certification.

## 11. Full scope trace

All22 original IDs from8.1; actual test per feature and exact source evidence, no generic all-pass. Primary WP below, cross-owner prerequisites retained. All NOT_RUN.

| Scope ID | Required feature | Package | Actual oracle |
| --- | --- | --- | --- |
| MVP-S01 | Character and control | MP05/06 | Ordinary movement, interaction, seat and safe context transition |
| MVP-S02 | First/third person | MP06 | Both camera modes; identical semantic authority |
| MVP-S03 | Free build camera | MP06 | Advisory selection, permitted reach/geometry |
| MVP-S04 | Placement and connections | MP02/05 | Empty assembly and current rejection |
| MVP-S05 | Construction editing | MP05 | Actual edit/remove and coherent graph |
| MVP-S06 | Rigid bodies | MP02/03/05 | Actual contact/step and declared tolerance |
| MVP-S07 | Breakable connections | MP02/05 | Actual failed edge and physical split |
| MVP-S08 | Individual damage | MP05 | Actual part/edge condition and no duplicate effect |
| MVP-S09 | Ground vehicles | MP02/05 | Actual player-built route and work |
| MVP-S10 | Electrical energy | MP02/05 | Grant, debit, loss and depleted case |
| MVP-S11 | Control signals | MP02/05 | Typed latch, causal actual drive, invalid case |
| MVP-S12 | Basic combat | MP05 | Actual permitted effect and prohibited no effect |
| MVP-S13 | Local gravity | MP03/05 | Actual force/torque and support, explicit source |
| MVP-S14 | One testing facility | MP03/04 | Actual RP-01 all modes, valid spawn and geometry |
| MVP-S15 | Sandbox | MP05 | Solo and shared full loop |
| MVP-S16 | Battle Arena | MP05 | Two sides, phase, budget and actual result |
| MVP-S17 | Transport-free Solo | MP05/11 | Factory trap and actual play after assets ready |
| MVP-S18 | Two-player P2P | MP05/11 | Approved actual two-computer scenario |
| MVP-S19 | Code/link | MP06/11 | Both ordinary paths and explicit admission |
| MVP-S20 | Construction budget | MP05 | Actual current cost once and insufficient denial |
| MVP-S21 | Blueprint | MP05/06 | Real save/import/export/recreate, new IDs/current cost |
| MVP-S22 | Controlled state restore | MP05 | Trusted continuation and separate scoped apply |

AC01 actual desktop production artifact readiness; AC02 publication remains Stage15 and G10; AC03 actual transport-free Solo after assets available, no cold-cache offline promise; AC04/05 actual two computers and shared P11; AC06/07 ordinary build/drive and real energy/signals; AC08/09 per-part condition and physical split; AC10 actual Blueprint/library roundtrip; AC11 trusted checkpoint continuation/scoped apply; AC12 actual Arena result precedence; AC13 actual independent source/declaration/AST/runtime; AC14 actual approved no-account/no-mandatory-payment profile, final release check later. Preserve14 canonical IDs and current NOT_RUN/BLOCKED, final assertion ledger8.27/29. M09 no new feature creep, M10 no feature removed or substitute only visual. Source-linked per-candidate asset and mechanic matrix with exact evidence before actual exit.

## 12. Performance and delivery

Carry8.15/22 actual W1=100/25/12 Low, W2=300/75/40 Target required candidate, W3=600/150/80 exploratory (parts/bodies/joints, not gameplay cap). Use final RP-01 and actual representative catalog/dynamic mechanisms, both scopes, required UI and audio, destruction burst, build/recreate/restore and final loading. Actual W1/W2 profile on reference physical devices, same exact qualified build/catalog/asset/solver/codec and routes. 3 runs required scenario,10s warmup+60s steady, fixed burst,30min soak,100 network lifecycle cycles (7.47 supersedes prior10 network; nonnetwork10 baseline with separate owner counters). Both roles and modes, actual physical route plus controlled named network injection per8.22; no simulated route substitute. All failure/unknown samples and p50/p95/p99/max, frame stalls and actual bytes; no additive percentiles or memory double counting.

| Metric | Low W1 | Target W2 |
| --- | --- | --- |
| Average FPS on defined display/profile | >=29 at capped30 | >=58 at60Hz |
| Frame interval p95/p99 | <=37/67ms | <=20/34ms |
| Game tick p95/p99 | <=8/14ms | <=5/10ms |
| Physics subset p95 | <=5ms | <=3ms |
| GPU p95 if available | <=25ms | <=12ms |
| Draw calls / triangles p95 | <=150/200k | <=300/500k |
| CPU-side live estimate | <=256MiB | <=512MiB |
| GPU allocation estimate | <=128MiB | <=256MiB (High384) |
| Decoded audio | <=24MiB | <=48MiB |
| Network CPU p95/frame | <=3ms | <=1.5ms |
| Immediate feedback p95 | <=100ms | <=50ms |

Target nominal CPU planning envelope Game5ms incl physics, render prep4, input/UI2, other2, reserve3.67; actual simultaneous/multiple ticks/tails separately, network/audio within total not additional. HUD continuous diagnostic candidate10Hz, immediate important events, no dropped mandatory or gameplay cadence change. Shared60Hz fixed; actual W2 encoded Full <=8192B and total64KiB/s ordinary, conditional anchored Delta only already qualified, no mandatory scope truncation or routine bulk. Current actual Q15/Q17 and fairness/confirmed latency/queue/age/lease thresholds unchanged. CPU/heap/native/WASM/audio/GPU/decode/refresh peak measured/estimated separately; W2 investigation peak768MiB not pass target. Unknown metrics not zero. Actual device list not assumed.

| Delivery candidate | Limit / measurement |
| --- | --- |
| Cold usable menu | <=2MiB transfer; <=3s |
| Cumulative first Solo playable | <=20MiB transfer; <=12s |
| Warm cached first Solo | <=5s, cache not guaranteed |
| Published dist raw files | <=100MiB |
| Raw allocation | 10MiB code/WASM/fonts/decoders +70 visual +15 audio +5 reserve |

Cold/warm target profile25Mbit/s down,5 up,50ms RTT and actual Target machine, scripted immediate selection; first Solo bytes cumulative not added to menu again. Exact transferSize/encodedBodySize/decodedBodySize, cache state, decode/compile/shader first-use, actual readiness and peak. No master/source assets in dist, no mandatory CDN/service worker. Vite base-aware static artifact test; Pages deployment actual Stage15, no live claim. Candidate budgets from5.21 subject actual measurement, no guarantee. Optimize compatible asset reuse/LOD, culling, selective UI updates, bounded queues and measured codec before review. No weakening physics or owner tests. If required quality/visibility/content not feasible hold Q18 and review alternate implementation; cosmetic extras defer only if not required, no unauthorized scope cut.

## 13. Integration trials and acceptance

MP-S01 Solo actual RP-01 normal user from empty yard builds qualified machine, drives, actual power/signal/break/improve, captures/saves/imports/recreates and controlled restore with fresh IDs; transport trap after assets available. MP-S02 shared Sandbox two physical computers actual code/link, both players build/use/break/improve and safe recovery/end with scope-safe facts. MP-S03 actual Arena in same RP-01 with finite independent budgets, phases, actual defeat/draw/deadline and interruption outcome separation. Reuse earlier qualified route thresholds only exact compatible fixture; final map routes and balance freeze before execution, no script auto success. Human observation and technical repeat separate. All supported catalog candidate functions exercised with actual independent fixtures, not require one giant machine. No final content measurements or human observations yet.

| Trial | Actual requirement |
| --- | --- |
| PT01 | Complete 24 candidate mapping and actual capability fixtures, unsupported mandatory hold |
| PT02 | One RP-01 eight-zone/nine-archetype layout, geometry/spawn/route/field and role balance |
| PT03 | Actual MP-S01 and all applicable local scope, transport-free/Blueprint/checkpoint |
| PT04 | Actual MP-S02 approved two-device shared, safe recovery/end and both scopes |
| PT05 | Actual MP-S03 role-swapped Arena and terminal/budget/phase oracle |
| PT06 | Ordinary UI workflows, contextual input, actual P11/unknown/readiness and storage |
| PT07 | Asset compatibility/essential cues/quality, split/restore/context loss and actual leases |
| PT08 | Actual audio activation/denial/mix/voice/lease and visual equivalents |
| PT09 | Accessibility and localization/fallback/strict parsing, ordinary keyboard and human observation |
| PT10 | Final-content W1/W2, loading/dist, memory/CPU/latency/bytes and lifecycle/soak |
| PT11 | Source/asset/license provenance, exact static artifact, final scope regression and audit handoff |

Exact evidence commit/lock/definition/catalog/config/asset hashes/fixture/browser/device/profile/route, actual P11/authorized observations and independent oracle, byte/timing/ownership counts, all failures/unknown; safe logs only. No raw credentials, hidden facts or private participant data. Pure tests/static cannot certify actual renderer/audio/native/provider or browser input. Stage11 actual source/content, Stage12/13 audit, Stage14/15 release. Owner paths from6.41/7.50: game definitions/environment/modes etc; client assets/{models,textures,audio,icons,images,fonts,manifest}, core/media and renderer/audio technical adapters, Presentation visual/audio, App feature/store/shared/styles/i18n as actual tree resolves. No mandatory empty scaffolds or generated asset files now.

## 14. Assertions

20 candidate assertions, 104 distinct original risk IDs checked against8.4–8.8. All PARTIAL / NOT_RUN / BLOCKED; exact source row individual closure preserved. Final WP/assertion mapping8.24/25/27/29. PLAN static; A actual source/declaration/AST; U/P independent unit/property; I real native/Game/Match; F faults/custody; E actual browser/user observations; N approved physical route; B measurements. Changed content/owner/profile invalidates affected evidence.

| Assertion | Package | Original risks | Action/oracle |
| --- | --- | --- | --- |
| MP-A01 | MP01/07 | R-GDD01,UX-R06,AD-R06,ARCH-DEFR03 | All22 features/14 AC/24 candidate positions preserved, each exact definition/evidence; no thin-slice substitution |
| MP-A02 | MP02 | ARCH-BUILDR16,ARCH-MACHR25,ARCH-MACHR06,ARCH-ENERR14,ARCH-AUTOR01 | Actual per-candidate capability, geometry/config/owner links and independent mechanical/work/typed signal evidence |
| MP-A03 | MP03 | AD-R05,R-GDD06,ARCH-MODER01,ARCH-MODER03,ARCH-MODER10 | Actual one authored RP-01, full geometry/spawn/role/phase/route tests, no hidden map-specific authority |
| MP-A04 | MP03/05 | ARCH-ANOMR03,ARCH-ANOMR08,ARCH-ANOMR14,ARCH-DMGR14 | Actual field contribution and load, boundary vs active field, external energy provenance, no duplicated force |
| MP-A05 | MP04 | ARCH-MEDIAR01,ARCH-MEDIAR02,ARCH-MEDIAR03,ARCH-RENDERR05,AD-R07 | Actual asset manifest closure, revisions/units/pivots/ports and licenses, no physics derived from mesh |
| MP-A06 | MP04/11 | ARCH-MEDIAR04,ARCH-MEDIAR05,ARCH-MEDIAR06,ARCH-MEDIAR07,TS-PDR08 | Required actual asset readiness, bounded decode/cancel, failed essential asset blocks presentation readiness |
| MP-A07 | MP05 | R-GDD02,ARCH-STRUCTR09,ARCH-MACHR11,ARCH-STATER04,ARCH-MODER16 | Actual three-mode ordinary gameplay, continuity and budget, no visual/debug success |
| MP-A08 | MP05/11 | R-GDD04,NET-PERFR01,NET-REVR07,NET-STOPR21,NET-RECOR23 | Actual approved physical shared and safe recovery/end, actual result not invented, Solo independent |
| MP-A09 | MP06 | UX-R01,UX-R03,ARCH-FEATR04,ARCH-RENDERR08,ARCH-RENDERR16 | Actual HUD/build/catalog/diagnostics and scope-safe selection, unknown distinct, committed result |
| MP-A10 | MP06/10 | UX-R02,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08,ARCH-INPUTR11,ARCH-INPUTR14 | Actual keyboard/IME/modal/Pointer Lock/context cancellation and fresh press, no dual activation |
| MP-A11 | MP06 | UX-R04,UX-R05,UX-R07,ARCH-STORER08,NET-GAMER10 | Normal join/arena/result/Blueprint flows, actual tx.done, separate lobby/phase and unknown |
| MP-A12 | MP08 | AD-R01,AD-R04,ARCH-RENDERR03,ARCH-RENDERR06,ARCH-RENDERR14 | Actual scoped visual identity/animation/split/restore, no stale effect or authoritative visuals |
| MP-A13 | MP08/11 | AD-R02,AD-R03,TS-PDR05,TS-PDR09,ARCH-RENDERR15,ARCH-RENDERR20 | Actual LOD/material/batch/quality performance and essential cues in all settings, physics invariant |
| MP-A14 | MP09 | ARCH-MEDIAR11,ARCH-MEDIAR12,ARCH-MEDIAR13,ARCH-MEDIAR14,ARCH-MEDIAR18 | Actual gesture activation, blocked nonfatal, independent voices/shared buffers and bounded tails |
| MP-A15 | MP09 | ARCH-MEDIAR15,ARCH-MEDIAR16,ARCH-MEDIAR17,ARCH-MEDIAR19,AD-R08 | Actual scoped listener and cues, mute/restore no replay, session cleanup keeps UI context |
| MP-A16 | MP10 | UX-R09,UX-R10,ARCH-UIR01,ARCH-UIR05,ARCH-UIR08 | Actual semantic UI/keyboard/focus/scale/contrast/motion and translation tests, no blanket certification |
| MP-A17 | MP10 | ARCH-UIR09,ARCH-UIR10,ARCH-UIR11,ARCH-UIR12,ARCH-UIR13 | Actual locale format/parser, fallback, untrusted text, essential signals and unchanged canonical values |
| MP-A18 | MP11 | TS-PDR01,TS-PDR02,TS-PDR03,TS-PDR04,NET-PERFR02,NET-PERFR04,UX-R08 | Actual final content W1/W2, both directions, CPU/GPU/memory/bytes and no scope reduction |
| MP-A19 | MP11 | TS-PDR06,TS-PDR07,TS-PDR11,ARCH-MEDIAR08,ARCH-RENDERR13,NET-FAILR24 | Actual restore/destruction/decode/resize/context loss/lifecycle custody, static artifact compatibility |
| MP-A20 | MP12 | R-GDD07,R-GDD09,TS-PDR10,TS-PDR12,ARCH-PRR11,ARCH-TESTR01 | Exact integrated evidence and deferred release/legal gates, no cold offline guarantee or false empirical pass |

## 15. Q18 exit and production planning handoff

M09 actual MP01–07 all22 features and required catalog/content trace, three integrated scenarios, compatible candidate artifact and actual scope acceptance (except later deployment/qualification explicitly tracked). M10 actual MP08–12 required visual/audio/UI/accessibility/settings and actual final-content W1/W2 and lifecycle regression. Q18 actual exit requires current Q17, required applicable AC evidence, explicit remaining later stage gates, no missing mandatory feature; G5/G7/G8 scoped actual evidence, G9 individual audit still later. All G1–4/G9 BLOCKED; G5–8/G10 NOT_RUN at planning time. No risk closed. Actual RP-01 dimensions/spawns/balance, exact definitions and asset counts/licenses, device inventory/provider approval, locale review, audio/contrast/CPU/GPU/browser/physical route evidence unresolved. No code/tests/asset generation, installation, service activation, deploy or Blind change. Static 12 nodes/17 known hard edges no cycle; 20 assertions/104 source IDs checked.

8.24 consolidates package dependencies across8.10–23; Q01–20 and milestone graph kept distinct. No estimated duration-based critical path without effort/resource estimates; identify logical longest dependency chains, not schedule promise. M09/M10 planning complete, Production Milestones block8.16–23 complete, practical qualification NOT_RUN.

## 16. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-MPQR01 | Candidate catalog mistaken for 24 rigid body types | High | Exact functional mapping and review |
| ROAD-MPQR02 | Required position unsupported by actual native/owner model | Critical | Qualification hold, reviewed equivalent only |
| ROAD-MPQR03 | Final asset geometry diverges from semantic collider/mount | Critical | Offline and actual alignment fixture |
| ROAD-MPQR04 | Map zones create hidden mode rule or second map | Critical | One world, explicit Mode permissions |
| ROAD-MPQR05 | RP-01 spawn, clearance, route or Arena asymmetry invalid | Critical | Actual geometry and role-swapped tests |
| ROAD-MPQR06 | Gravity generator creates unaccounted work or ambiguous field | Critical | Actual bounded source and field evidence |
| ROAD-MPQR07 | Early prototype fixture treated as final RP-01 proof | Critical | Final authored fixture requalification |
| ROAD-MPQR08 | Mandatory cue missing but playable declared ready | Critical | Essential asset readiness gate |
| ROAD-MPQR09 | Asset external URI or license unknown | Critical | Exact manifest/dependency/provenance and release hold |
| ROAD-MPQR10 | Late decode resurrects old scene or double disposes shared texture | Critical | Owned leases/generation and actual cleanup |
| ROAD-MPQR11 | HUD overloaded or shows unavailable data as zero | Critical | Contextual read model and scope-safe diagnostics |
| ROAD-MPQR12 | Normal player flow replaced with debug command | Critical | Ordinary UI and actual P11 trace |
| ROAD-MPQR13 | Visual quality changes rules/authority | Critical | Invariant test across presets |
| ROAD-MPQR14 | Color alone or effects obscure important signals | Critical | Redundant cues and actual background tests |
| ROAD-MPQR15 | Interpolation/effects replay after restore/split | Critical | Generation fence and actual committed facts |
| ROAD-MPQR16 | Audio activation failure blocks Game | Critical | Independent nonfatal audio state |
| ROAD-MPQR17 | Free camera audio leaks hidden source | Critical | Authorized listener/source scope |
| ROAD-MPQR18 | Voice cap ignores fading/pending starts | Critical | Actual registry and bounded leases |
| ROAD-MPQR19 | Modal/IME/rebind leaves held action active | Critical | Q06 actual proof or stop |
| ROAD-MPQR20 | Translation/parser changes canonical payload | Critical | Exact semantic equality and locale strict parser |
| ROAD-MPQR21 | English fallback missing essential error or untranslated key | Critical | Complete baseline and explicit locale gate |
| ROAD-MPQR22 | Russian translation quality unavailable | High | Candidate second locale, review before enable |
| ROAD-MPQR23 | W2 pass claimed from simpler scene or synthetic hardware | Critical | Actual final content and role/device profile |
| ROAD-MPQR24 | Delivery budget exceeded by master assets or duplicate formats | High | Measured dist and mandatory load grouping |
| ROAD-MPQR25 | Name/emblem uniqueness assumed from prior design | High | Actual legal/licensing review before release |
| ROAD-MPQR26 | Final polish removes mandatory functionality or adds deferred features | Critical | Scope diff, change control and repeated acceptance |
| ROAD-MPQR27 | Human accessibility/usability evidence missing | High | Actual participant and manual browser checks; mark blocked |

All open. Next **8.24 — Production Dependency Graph & Critical Path**.
