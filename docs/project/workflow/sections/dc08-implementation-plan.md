# DC08.1 — Neutral and revocation proof entry / architecture reconciliation

**Status:** DOCUMENTARY PREPARATION, runtime NOT_RUN; actual P3/P11/device safety and Q06 BLOCKED. Stage11 IT04 INPUT, WP-DOMAIN-NEUTRAL-PROOF, S01/S09/S11, AC06/07/13, DC-A10/DC-A11. Game Control / Core Input owners. Exact integrated baseline f410dec8f6fcdf98e6e6f3ad894dcbf321706f1d, remote-only, one writer, sole write this document. Root/Client/Game AGENTS and canonical match/game architecture skills read directly. [Roadmap](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [dependency graph](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md), [iteration packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md).

## 1. Entry and actual inventory

Hard predecessors DC03/DC04 qualified owner-local leaves; [DC03](dc03-final-scoped-review.md), [DC04](dc04-final-scoped-review.md). DC07 integrated immediately before this work but not a hard DC08 predecessor; [DC07 review](dc07-final-scoped-review.md), [full evidence](dc07-strict-thin-full-regression-evidence.md): 52/52 gates, 944 named DC cases per environment, 1888 total, exact tested source f307aa77567cd7958369b81a23a1ebf2ee2d5cca. Main contains 678 blobs. No existing DC08 documents. Actual Client has App.vue/main.ts plus DC07 private Core JSON and Match codec/registry/schema leaves; no Core Input runtime, browser source lifecycle, action aggregation, context/layer/remap, pointer-lock port, Match semantic input bridge or app integration. Game public index still exports only createGame and headless fixture types; no public held control/seat/device/commit-proof seam. Do not deep-import Game from Client, introduce public barrels, or claim a live input stack.

Existing Game private controlRegistry.ts creates/verifies control state and transitions grant/rebind/revoke; heldControl.ts applies complete setHeldLevel/neutralizeHeld and samples control state. DC04 executeCandidateBatch.ts processes admitted held commands in candidate FIFO, not actual device P3 or P11. [DC03 binding](dc03-control-binding-contract.md), [DC03 neutral](dc03-held-neutral-contract.md). Reuse actual owner-local primitives without duplicating semantics or mutating previous qualified files. Inspect exact signatures and current fixture consumers before any lease. Local candidate proof and real authoritative safety evidence remain distinct.

## 2. Normative boundaries

| Source | Required behavior |
| --- | --- |
| [6.29](../../../stages/06-architecture/29-input-and-action-architecture.md), [Input owner](../../../apps/client/architecture/sections/input-flow.md) | Explicit create/start/stop/dispose; no import-time listeners. Physical state, action contributions, discrete occurrences and deltas distinct. Physical code, no key fallback; repeat not fresh; release tracked key regardless current focus. Per-button pointer sessions. One active context and layer, priority/latest tie, snapshot started recipients. Exactly one terminal phase for each started recipient, none for nonstarter. Remove active record before terminal callbacks; guard reentry, isolate errors. |
| [6.29](../../../stages/06-architecture/29-input-and-action-architecture.md), [Core owner](../../../apps/client/architecture/sections/core-flow.md) | Multiple bindings aggregate independently, opposing axes cancel and clamp, release one does not erase another. Cancel on remap/context/layer/focus/menu/lock loss/stop/dispose. Suppress stale held reactivation, require fresh nonrepeat press; blur/hidden clear known physical state. IME/native UI owns text and activation; no duplicate custom gameplay. Pointer lock observed actual document state, not promise success. No browser capability promise absent actual evidence. |
| [Game participant owner](../../../game/sections/participants-and-commands.md), [DC03 held contract](dc03-held-neutral-contract.md) | Game owns semantic control, eligibility, revisions, complete held level and P3 sample. Locomotion zero axes neutral, explicit drive coast neutral, zero drive demand variant and brake not equivalent to coast. Revocation affects only current affected binding, invalidates stale revision; unrelated participants and autonomous state retained. Unbound/ineligible distinct from neutral, no proof from missing sample. |
| [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md) | Separate desired, received, admitted, committed and accepted pending. Cancel unsubmitted local work only, never silently withdraw accepted Game FIFO. Exact old valid semantic context; no refreshing stale token or touching new binding. Release reserve not guarantee. No hidden cleanup tick, no P3 guarantee from queued release or absent proof; actual lease/fence model DC09, safe end/recovery DC10. |
| [Dependency matrix](../../architecture/sections/module-boundaries.md), [Client instructions](../../../../apps/client/AGENTS.md), [Game instructions](../../../../game/AGENTS.md) | Core generic DOM/device normalization only; App owns bindings/UI, Match semantic mapping, Game source-neutral rule authority. No reverse Core business imports, Game browser/clock/network types, Client→Engine, or private cross-owner import. Test Game and Client closures separately; fixture composition is not public authority. |

## 3. Eligible bounded work and explicit exclusions

Define generic private Core Input candidate for bounded physical identities, registered action descriptors, one selected scope, started recipient identity and immutable observable snapshots. Implement deterministic press/repeat/release/cancel, independent held contributions and bounded discrete occurrences; distinguish suppression until release from physical reset and never reconstruct unknown held keys. Context, layer, binding revision and focus transitions invalidate previous sessions before activation; terminal delivery exactly once even reentry/fault, native UI/text/IME excluded from gameplay. Add actual isolated browser source/lifecycle adapter only within later exact lease, with keyboard, per-button mouse, blur/visibility and observed lock transition evidence. Distinguish injected source controls from native browser observations; no physical lock success, trusted activation, OS key or device availability claim from synthetic event alone. No camera, complete remapping UI, storage or new provider.

Game owner candidate may independently verify exact affected binding grant/rebind/revoke, explicit neutral, old immutable state isolation, current eligibility and stale command denial using actual DC03/DC04 leaves. Exercise ordered candidate FIFO and revocation effects without pretending a sealed candidate is P11. Preserve independent unrelated control and an independent autonomous fixture sentinel, not actual device physics. No new Game public method, privileged reset, generic state setter, invented seat transition or force-neutral patch. Actual P3/P6 physical effect and coherent P11, full owner approval and safe tick with accepted pending activation remain blocked unless separately proven. Record inability to prove, not a successful release.

Keep Client and Game leaves separately qualified. No Match adapter or transport activation until real public semantic seam; no leases, seq, message502/503/605, expiry arithmetic or recovery implementation in DC08. No C2/C3 self-approval. Solo no transport and no live composition claimed. Scope exact path/fixture lease and bounded limits frozen in DC08.6; no broad future tree creation.

## 4. Assertion allocation

| Assertion | Candidate contribution | Residual evidence |
| --- | --- | --- |
| DC-A10 / ARCH-INPUTR03,05,06,07,08 | Actual Core local lifecycle, repeat/chord/remap/focus/menu/text/IME/lock cancellation, one terminal per starter, fresh press, no duplicate gameplay/native routing in selected scope | Full App/Match semantic consumer, actual browser capability/OS coverage and genuine end-to-end neutral intent |
| DC-A11 / ARCH-PCER04, NET-INPR15 | Actual Game private affected-binding transition and sample checks, stale denial, unaffected participant and autonomous fixture preservation, accepted FIFO distinction | Actual seat/device revocation before physical effect, P3/P11 and full owner proof; safe continuation DC09–11 |

[Client risks](../../../stages/08-roadmap/06-architecture-risk-backlog-client-and-integration.md), [Game risks](../../../stages/08-roadmap/05-architecture-risk-backlog-core-and-game.md), [network risks](../../../stages/08-roadmap/07-network-risk-backlog-foundation-and-protocol.md). No source risk closed by design.

## 5. Bounded child sequence

| Child | Deliverable |
| --- | --- |
| DC08.2 | Exact Game neutral/revocation state, affected scope and candidate FIFO oracle |
| DC08.3 | Core physical identities, action aggregation and per-start lifecycle contract |
| DC08.4 | Context/layer/remap, focus/text/IME, native UI and reentrant cancellation contract |
| DC08.5 | Browser source lifecycle, per-button routing, lock observation and semantic handoff boundary |
| DC08.6 | Freeze exact Game/Client production/test leaves, independent cases, browser evidence categories, compiler closures and hosted qualification plan |
| DC08.7 | Implement eligible owner-local leaves; actual focused and full regression; retain failures |
| DC08.8 | Final scoped audit, guarded integration if justified, residual proof and DC09 handoff |

Preserve 52 prior gates and 944 named DC cases per environment; add only justified distinct DC08 checks with exact denominators at DC08.6. Source/test lease not granted here beyond this document. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 remain OPEN. No release, dependency/lock, permanent CI, public entry, existing file change or actual provider activation. Next DC08.2.
