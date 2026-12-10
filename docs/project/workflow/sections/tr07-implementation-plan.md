# TR07.1 — Provider research entry and task packet

**Disposition: READY for read-only provider research; zero approved endpoints; no network activation.** Stage11 / IT05 / M02 / WP-TRANSPORT-PROVIDER-REVIEW, Infrastructure / Privacy. S18,S19; AC04,AC05,AC14; TR-A11,TR-A12; NET-ICER06,NET-ICER07,NET-ICER08,NET-PERFR30,NET-SIGR01,TS-NTR02,TS-NTR09. Q08/G2 BLOCKED, Q07/G1 BLOCKED, M02 OPEN. This packet is not an approval or a profile.

## 1. Entry and dependency boundary

Exact main `60b3ea3c0ea5d351c273efa7134a9a1ae8eed841`; independent work branch `stage11/tr07-provider-review-work`. F08 predecessor satisfied in the accepted Stage10 history; [8.24 graph](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md) explicitly permits TR07 after F08 independently of Q01 and TR02. TR01 bounded audit integrated; TR02 work branch remains BLOCKED at `766572234c9c61826f18cd1881bee69148deb742` ([evidence](https://github.com/djakuzi/build-and-break/blob/766572234c9c61826f18cd1881bee69148deb742/docs/project/workflow/sections/tr02-focused-qualification-evidence.md)). Do not merge that branch, bypass its controls or activate SDK. TR08 needs actual TR01 and TR07 dispositions; TR09 needs TR06 and TR08 plus Q07. No provider permission inferred from user delegation.

Read root and Client AGENTS, platform-bridge canonical skill, 8.14/24/25/29, 7.9/10/45/47, change and documentation rules. Sources: [root](../../../../AGENTS.md), [Client](../../../../apps/client/AGENTS.md), [platform bridge](../../../../.ai-core/client/skills/platform-bridge/SKILL.md), [change control](../rules/changeRule.md), [docs](../rules/docsRule.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md), [8.25](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [signaling](../../../stages/07-networking/09-signaling-and-peer-discovery.md), [ICE](../../../stages/07-networking/10-ice-stun-and-turn.md), [privacy](../../../stages/07-networking/45-network-security-and-privacy.md), [budgets](../../../stages/07-networking/47-network-performance-and-infrastructure-budgets.md). No normative supersession.

## 2. Scope and fixed inventory

Read-only research of official public HTTP documentation, operator policies, applicable terms, privacy notices, published limits and permission statements; search-indexed or archived material labeled accordingly. No WSS handshake, NIP-01 publication/subscription, STUN request, TURN allocation, SDK execution, traffic test, account creation, acceptance of terms, billing, messages to operators or transfer of project secrets. No provider activation, no code/config/lock/CI changes. Public documentation retrieval is not evidence of live service availability.

Denominator is fixed to historical 7.9 section5 and 7.10/8.14: 30 unique WSS URLs and four STUN URIs. Reconcile with pinned TR01 artifacts before final review; do not silently replace unavailable entries. Starting disposition UNKNOWN for all 34; historical UNVERIFIED maps to UNKNOWN, not REJECTED or approved. Priority research candidates: nostr-01.yakihonne.com, relay.nostr.net, relay.primal.net, relay.wavlake.com; Cloudflare STUN first, Google reserve. No provider chosen.

## 3. Child sequence and one-writer leaf scope

| Child | Exact proposed leaf (under docs/project/workflow/sections/) | Exit |
| --- | --- | --- |
| TR07.1 | tr07-implementation-plan.md | Scope, denominator, entry and oracle |
| TR07.2 | tr07-provider-inventory.md | 30 relay / four STUN rows, exact identity and source reconciliation |
| TR07.3 | tr07-relay-priority-research.md | Four priority relay dossiers, dated sources, missing predicates |
| TR07.4 | tr07-relay-remaining-research.md | Remaining 26 relay dossiers, bounded operator/source discovery |
| TR07.5 | tr07-stun-provider-research.md | Four URI rows with operator-specific terms, scope, limits and privacy |
| TR07.6 | tr07-provider-privacy-and-limits.md | Cross-provider privacy, metadata, costs, retention, independence and proposed test limits |
| TR07.7 | tr07-provider-decision-matrix.md | 34 exact dispositions, evidence and explicit permission gaps, no unapproved profile |
| TR07.8 | tr07-final-scoped-review.md | Coverage, link/source/date review, risks, approved vs blocked predicates |
| TR07.9 | tr07-integration-evidence.md | Guarded documentary integration only if scope reviewed; no implied approval or runtime |

Only TR07.1 writable now. Subsequent leaves require exact predecessor readback, one writer and verified scope. Nine child packets are a local execution choice, not additional roadmap work packages. If public source cannot be accessed, record attempted source and UNKNOWN; no fabricated quote, terms or live availability. No alternate provider outside inventory without explicit reviewed change.

## 4. Independent evidence and approval oracle

For each URI record exact endpoint, operator attribution and basis, official contact if published, evidence URL/document title, access date, effective/revision date if known, applicability to endpoint, permitted automated non-social ephemeral signaling or STUN use, browser/protocol support, auth/account/payment/PoW, explicit quotas and rate limits, privacy/retention and data recipients, geographic/age restrictions where applicable, test volume/time scope and authority, expiry/recheck condition, contradictory evidence and status. Unknown fields stay UNKNOWN; public product terms do not automatically apply to relay; NIP-11 optional fields are information only. No raw user data or addresses collected from users.

- UNKNOWN: missing/ambiguous operator, terms applicability, permission, privacy, limits, cost, test scope or authority. Exclude from approved allowlist. Inaccessible source is not proof of denial.
- REJECTED: dated applicable prohibition or material mismatch with baseline, with precise reason and source. No circumvention.
- APPROVED_FOR_TEST: only actual compatible operator permission plus documented internal scope/approver, limits, privacy, no mandatory account/payment, exact endpoint and recheck condition; no inferred approval. Separate runtime prerequisites remain.
- APPROVED_FOR_RELEASE: separate reviewed release authorization and current evidence; never inferred from test permission.

Positive documentation control: every claimed permission must identify actual applicable operator source and scope; otherwise UNKNOWN. Negative controls: generic NIP-11 support, public/free label, client terms, sample STUN URL, prior reachability, distinct domains or absent rate limits do not establish eligibility. Target five reviewed common Nostr relay endpoints; fewer requires explicit reviewed profile decision, no fallback to all30. No mandatory TURN. Distinct DNS names do not prove operator independence. If no qualifying endpoints, record blocker and retain Q08; dossier coverage may finish without approval.

## 5. Verification and handoff

For each child use exact GitHub ref/tree/readback and nonforced compare-and-swap updates; compare changed paths and check local links/IDs and source coverage. Research uses ordinary public HTTP document lookup only, record date and source status; no live protocol verification. No runtime tests required for documentary entry; runtime NOT_RUN. Distinguish source evidence, policy interpretation, operator permission and actual performance. Preserve TR02 blocked branch and TR01 evidence; main unchanged until explicitly scoped documentary integration. No production config, runtime dependency, service activation, approval, release or aggregate M02 completion. Next TR07.2 exact inventory reconciliation.
